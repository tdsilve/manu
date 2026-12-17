from fastapi import FastAPI


def create_app() -> FastAPI:
    app = FastAPI(title="Manu")

    @app.get("/saude")
    def saude() -> dict[str, str]:
        return {"status": "ok"}

    return app
