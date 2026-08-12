import os
import uuid

from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename

from services.similarity_service import search_with_fallback
from services.caption_service import generate_image_caption
from services.dataset_service import rebuild_embeddings_from_dataset

image_bp = Blueprint("image_bp", __name__)

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp", "bmp"}


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def save_uploaded_file(file_storage):
    temp_dir = os.getenv("TEMP_UPLOADS", "./temp_uploads")
    os.makedirs(temp_dir, exist_ok=True)

    original_name = secure_filename(file_storage.filename)
    unique_name = f"{uuid.uuid4().hex}_{original_name}"
    file_path = os.path.join(temp_dir, unique_name)

    file_storage.save(file_path)
    return file_path


@image_bp.route("/similarImages", methods=["POST"])
def similar_images():
    if "image" not in request.files:
        return jsonify({"success": False, "message": "Image file is required"}), 400

    file = request.files["image"]

    if file.filename == "":
        return jsonify({"success": False, "message": "Empty filename"}), 400

    if not allowed_file(file.filename):
        return jsonify({"success": False, "message": "Unsupported image type"}), 400

    top_k = request.form.get("top_k", 20, type=int)

    file_path = save_uploaded_file(file)

    try:
        result = search_with_fallback(file_path, top_k=top_k)

        summary = {
            "success": True,
            "match_type": result["match_type"],
            "confidence": round(result["confidence"], 4),
            "caption": result["caption"],
            "message": result["message"],
            "results": result["local_results"] if result["match_type"] in ["local", "hybrid"] else result["fallback_results"]
        }

        if result["match_type"] == "hybrid":
            summary["results"] = {
                "local_results": result["local_results"],
                "fallback_results": result["fallback_results"]
            }

        return jsonify(summary), 200

    finally:
        if os.path.exists(file_path):
            os.remove(file_path)


@image_bp.route("/findCaptionForImages", methods=["POST"])
def find_caption_for_images():
    if "image" not in request.files:
        return jsonify({"success": False, "message": "Image file is required"}), 400

    file = request.files["image"]

    if file.filename == "":
        return jsonify({"success": False, "message": "Empty filename"}), 400

    if not allowed_file(file.filename):
        return jsonify({"success": False, "message": "Unsupported image type"}), 400

    file_path = save_uploaded_file(file)

    try:
        caption = generate_image_caption(file_path)

        return jsonify({
            "success": True,
            "caption": caption,
            "message": "Caption generated successfully"
        }), 200

    finally:
        if os.path.exists(file_path):
            os.remove(file_path)


@image_bp.route("/rebuildDatasetIndex", methods=["POST"])
def rebuild_dataset_index():
    result = rebuild_embeddings_from_dataset()
    status_code = 200 if result["total_embeddings_saved"] > 0 else 400
    return jsonify({
        "success": result["total_embeddings_saved"] > 0,
        **result
    }), status_code