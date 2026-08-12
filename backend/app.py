import os
from flask import Flask, jsonify
from dotenv import load_dotenv
from flask_cors import CORS
from flask import send_from_directory
from routers.image_routes import image_bp
from services.model_service import registry

load_dotenv()

DATASET_DIR = os.path.abspath("./dataset")  

def create_app():
    app = Flask(__name__)
    CORS(app, origins=["http://localhost:5173","https://roi-based-image-retrieval-31j6.vercel.app"])

    try:
        registry.initialize_all()
    except Exception as e:
        print(f"⚠️ Startup initialization warning: {e}")
    
    


    @image_bp.route("/dataset/<path:filename>")
    def serve_dataset(filename):
        return send_from_directory(DATASET_DIR, filename)

    @app.route("/", methods=["GET"])
    def health():
        return jsonify({
            "success": True,
            "message": "Image search backend is running",
            "resnet_loaded": registry.resnet_model is not None,
            "blip_loaded": registry.caption_model is not None,
            "faiss_loaded": registry.faiss_index is not None,
            "dataset_count": 0 if registry.image_paths is None else len(registry.image_paths)
        })

    app.register_blueprint(image_bp)
    return app


app = create_app()

if __name__ == "__main__":
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "5000"))
    app.run(host=host, port=port, debug=True, use_reloader=False)