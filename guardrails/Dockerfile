# NeMo Guardrails server for ContextComm AI.
# The server has no authentication: run it on a private network (see docker-compose.yml)
# or behind an authenticated gateway. Never expose port 8000 to the internet.
FROM python:3.12-slim

ARG NEMOGUARDRAILS_VERSION=0.25.0
ARG WITH_PRESIDIO=false

RUN pip install --no-cache-dir "nemoguardrails[server]==${NEMOGUARDRAILS_VERSION}" langchain langchain-community langchain-anthropic langchain-openai \
 && if [ "$WITH_PRESIDIO" = "true" ]; then \
      pip install --no-cache-dir "nemoguardrails[sdd]==${NEMOGUARDRAILS_VERSION}" && python -m spacy download en_core_web_lg; \
    fi

# Claude is reached through LangChain in NeMo Guardrails.
ENV NEMOGUARDRAILS_LLM_FRAMEWORK=langchain

COPY config /config
COPY prompts.yml /config/contextcomm-anthropic/prompts.yml
COPY prompts.yml /config/contextcomm-openai/prompts.yml

RUN useradd --create-home guard
USER guard
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/v1/rails/configs', timeout=4)"
CMD ["nemoguardrails", "server", "--config", "/config", "--port", "8000", "--disable-chat-ui"]
