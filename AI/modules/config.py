from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "EduAbroad BD AI Service"
    PORT: int = 8000
    ENVIRONMENT: str = "development"

    DATASET_DIR: str = "./dataset"
    SAVED_MODELS_DIR: str = "./saved_models"
    RESULTS_DIR: str = "./results"
    LOGS_DIR: str = "./logs"

    OPENAI_API_KEY: str = ""
    LLM_MODEL: str = "gpt-4o-mini"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
