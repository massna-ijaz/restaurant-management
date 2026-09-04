from __future__ import annotations

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AuthenticationError, ConflictError
from app.core.security import hash_password, verify_password
from app.modules.auth.models import User
from app.modules.auth.repository import UserRepository
from app.modules.auth.schemas import UserCreate


class AuthService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.users = UserRepository(session)

    async def authenticate(self, email: str, password: str) -> User:
        user = await self.users.get_by_email(email)
        if (
            user is None
            or not user.is_active
            or not verify_password(password, user.hashed_password)
        ):
            raise AuthenticationError("Incorrect email or password")
        return user

    async def create_user(self, data: UserCreate) -> User:
        normalized_email = str(data.email).strip().lower()
        if await self.users.get_by_email(normalized_email) is not None:
            raise ConflictError("A user with this email already exists", code="email_in_use")

        user = User(
            email=normalized_email,
            full_name=data.full_name.strip(),
            hashed_password=hash_password(data.password),
            role=data.role,
        )
        self.users.add(user)
        try:
            await self.session.commit()
        except IntegrityError as exc:
            await self.session.rollback()
            raise ConflictError(
                "A user with this email already exists", code="email_in_use"
            ) from exc
        await self.session.refresh(user)
        return user
