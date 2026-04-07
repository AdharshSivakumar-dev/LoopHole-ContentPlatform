from fastapi import HTTPException

class LoopHoleException(HTTPException):
    def __init__(self, status_code: int, code: str, message: str):
        super().__init__(status_code=status_code, detail={"error": True, "code": code, "message": message})
