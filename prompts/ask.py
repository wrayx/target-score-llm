"""Ask Claude which hole is new, the way the third version of target/score did.

    python prompts/ask.py                  # a box around the new hole (box.txt)
    python prompts/ask.py --score          # the earlier way: a score (score.txt)
    python prompts/ask.py --show           # print the prompt, send nothing

Without photos it uses the first pair on the site. Each run is one paid API call.
"""
import argparse
import base64
import json
import re
from io import BytesIO
from pathlib import Path

HERE = Path(__file__).parent
PAIR = HERE.parent / "public" / "demo" / "new-hole"

MODEL = "claude-haiku-4-5-20251001"
MAX_SIZE = 1568  # longest side in pixels

REQUEST = {
    "box": "Find the NEW shot hole and draw a bounding box around it.",
    "score": "Identify only the NEW shot hole.",
}


def load_prompt(kind: str, card: Path) -> str:
    text = (HERE / f"{kind}.txt").read_text().removesuffix("\n")
    return text.replace("{target_description}", card.read_text().removesuffix("\n"))


def photo_block(path: Path) -> dict:
    from PIL import Image

    photo = Image.open(path)
    if max(photo.size) > MAX_SIZE:
        ratio = MAX_SIZE / max(photo.size)
        photo = photo.resize((int(photo.size[0] * ratio), int(photo.size[1] * ratio)), Image.LANCZOS)
    jpeg = BytesIO()
    photo.convert("RGB").save(jpeg, format="JPEG", quality=85)
    data = base64.standard_b64encode(jpeg.getvalue()).decode()
    return {"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": data}}


def read_json(text: str) -> dict:
    """Claude sometimes puts a code fence or a sentence around the JSON."""
    fenced = re.search(r"```(?:json)?\s*\n(.*?)```", text, re.DOTALL)
    if fenced:
        text = fenced.group(1).strip()
    return json.loads(text[max(text.find("{"), 0):])


def ask(kind: str, before: Path, after: Path, card: Path) -> dict:
    import anthropic

    message = anthropic.Anthropic().messages.create(
        model=MODEL,
        max_tokens=1024,
        system=[{
            "type": "text",
            "text": load_prompt(kind, card),
            "cache_control": {"type": "ephemeral"},
        }],
        messages=[{"role": "user", "content": [
            {"type": "text", "text": "First image (BEFORE):"},
            photo_block(before),
            {"type": "text", "text": "Second image (AFTER):"},
            photo_block(after),
            {"type": "text", "text": REQUEST[kind]},
        ]}],
    )
    if message.stop_reason != "end_turn":
        raise SystemExit(f"Claude stopped early: {message.stop_reason}")
    return read_json("".join(block.text for block in message.content if block.type == "text"))


def main() -> None:
    parser = argparse.ArgumentParser(description="Ask Claude which hole is new")
    parser.add_argument("before", nargs="?", type=Path, default=PAIR / "before.jpg")
    parser.add_argument("after", nargs="?", type=Path, default=PAIR / "after.jpg")
    parser.add_argument("--card", type=Path, default=HERE / "white-card.txt", help="description of the card")
    parser.add_argument("--score", action="store_true", help="ask for a score, not a box")
    parser.add_argument("--show", action="store_true", help="print the prompt and stop")
    args = parser.parse_args()

    kind = "score" if args.score else "box"
    if args.show:
        print(load_prompt(kind, args.card))
    else:
        print(json.dumps(ask(kind, args.before, args.after, args.card), indent=2))


if __name__ == "__main__":
    main()
