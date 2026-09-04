from __future__ import annotations

from fastapi import APIRouter, status

from app.common.dependencies import CurrentUser, DbSession, ManagerUser
from app.core.security import create_access_token
from app.modules.auth.schemas import LoginRequest, TokenResponse, UserCreate, UserRead
from app.modules.auth.service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=TokenResponse)
async def login(data: LoginRequest, session: DbSession) -> TokenResponse:
    user = await AuthService(session).authenticate(str(data.email), data.password)
    return TokenResponse(access_token=create_access_token(str(user.id)))


@router.get("/me", response_model=UserRead)
async def read_current_user(user: CurrentUser) -> UserRead:
    return UserRead.model_validate(user)


@router.post("/users", response_model=UserRead, status_code=status.HTTP_201_CREATED)
async def create_user(
    data: UserCreate,
    session: DbSession,
    _manager: ManagerUser,
) -> UserRead:
    user = await AuthService(session).create_user(data)
    return UserRead.model_validate(user)
