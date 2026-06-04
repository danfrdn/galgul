from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from cards import CARD_PAIRS

app = FastAPI()

app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/api/cards")
def get_cards():
    return {"pairs": [[a, b] for a, b in CARD_PAIRS]}


@app.get("/")
def index():
    return FileResponse("static/index.html")
