from PIL import Image
from services.model_service import registry


def clean_caption(text: str | None) -> str | None:
    if not text:
        return text

    words = text.split()
    cleaned = []

    for word in words:
        if len(cleaned) >= 2 and cleaned[-1] == word and cleaned[-2] == word:
            continue
        cleaned.append(word)

    return " ".join(cleaned[:6])


def generate_image_caption(image_path: str, prompt: str = None) -> str | None:
    try:
        if registry.caption_model is None or registry.caption_processor is None:
            registry.load_blip()

        image = Image.open(image_path).convert("RGB")

        if prompt:
            inputs = registry.caption_processor(
                images=image,
                text=prompt,
                return_tensors="pt"
            ).to(registry.device)
        else:
            inputs = registry.caption_processor(
                images=image,
                return_tensors="pt"
            ).to(registry.device)

        output = registry.caption_model.generate(
            **inputs,
            max_new_tokens=20,
            num_beams=4
        )

        caption = registry.caption_processor.decode(output[0], skip_special_tokens=True)
        return clean_caption(caption.strip())

    except Exception as e:
        print(f"❌ Caption generation failed: {e}")
        return None