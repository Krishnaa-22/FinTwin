import hashlib, hmac, os, time
import jwt
from app.core.config import settings

ALGORITHM = 'HS256'
def hash_password(password: str) -> str:
    salt = os.urandom(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return f"scrypt${salt.hex()}${digest.hex()}"

def verify_password(password: str, encoded: str) -> bool:
    try:
        scheme, salt_hex, digest_hex = encoded.split('$', 2)
        if scheme != 'scrypt': return False
        actual = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt_hex), n=2**14, r=8, p=1)
        return hmac.compare_digest(actual.hex(), digest_hex)
    except (ValueError, TypeError): return False

def create_access_token(subject: str) -> str:
    now = int(time.time())
    return jwt.encode({'sub': subject, 'iat': now, 'exp': now + settings.access_token_minutes * 60}, settings.jwt_secret, algorithm=ALGORITHM)

def decode_access_token(token: str) -> str | None:
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=[ALGORITHM])
        subject = payload.get('sub')
        return subject if isinstance(subject, str) and subject else None
    except jwt.PyJWTError: return None
