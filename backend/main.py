from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

import risk
import seed
from db import SessionLocal, Plan


@asynccontextmanager
async def lifespan(app):
    seed.seed_if_empty()
    yield


app = FastAPI(title='SowWise API', lifespan=lifespan)


class RiskRequest(BaseModel):
    district: str
    crop: str
    acres: float = Field(gt=0)
    cost: float = Field(gt=0)
    own_in_db: bool = False


class PlanRequest(BaseModel):
    district: str
    crop: str
    acres: float = Field(gt=0)


def check_crop(crop):
    if crop not in risk.CROPS:
        raise HTTPException(status_code=400, detail='Unknown crop')


@app.get('/api/health')
def health():
    return {'ok': True}


@app.post('/api/risk')
def get_risk(req: RiskRequest):
    check_crop(req.crop)
    with SessionLocal() as s:
        result = risk.compute(s, req.district.lower(), req.crop, req.acres, req.cost, req.own_in_db)
    if result is None:
        raise HTTPException(status_code=404, detail='No price data for this district and crop')
    return result


@app.post('/api/plans')
def add_plan(req: PlanRequest):
    check_crop(req.crop)
    with SessionLocal() as s:
        s.add(Plan(district=req.district.lower(), crop=req.crop, acres=req.acres, source='user'))
        s.commit()
    return {'ok': True}


@app.post('/api/plans/reset')
def reset_plans():
    with SessionLocal() as s:
        seed.reset_user_plans(s)
        s.commit()
    return {'ok': True}


# --- Serve the built frontend (used when deployed: one service, one https link) ---
DIST = Path(__file__).resolve().parent.parent / 'dist'
if DIST.is_dir():
    app.mount('/assets', StaticFiles(directory=DIST / 'assets'), name='assets')

    @app.get('/{path:path}', include_in_schema=False)
    def frontend(path: str):
        target = (DIST / path).resolve()
        if path and target.is_file() and DIST in target.parents:
            return FileResponse(target)
        return FileResponse(DIST / 'index.html')
