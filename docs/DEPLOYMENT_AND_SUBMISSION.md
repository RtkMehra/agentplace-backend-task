# Deployment and submission checklist

## Deploy

1. Create a new Git repository and push this project.
2. Deploy using the included Dockerfile or `render.yaml`.
3. Configure `API_KEY` as a private secret with at least 24 characters. Do not put it in source control.
4. Confirm the public service responds to `GET /health` with HTTP 200.
5. Confirm the product and order routes work with the bearer token and return 401 without it.
6. Copy the public HTTPS base URL. Use that URL when configuring the Agentplace tools.

## Smoke-test deployed endpoints

```bash
curl -i https://YOUR-DEPLOYED-HOST/health

curl -i https://YOUR-DEPLOYED-HOST/v1/products/P-1001/stock \
  -H 'Authorization: Bearer YOUR_API_KEY'

curl -i https://YOUR-DEPLOYED-HOST/v1/orders/O-2002/status \
  -H 'Authorization: Bearer YOUR_API_KEY'

# Must return 401:
curl -i https://YOUR-DEPLOYED-HOST/v1/products/P-1001/stock
```

## Submission email

To: `nikita@agentplace.io`

Subject: `Application: Backend Engineer`

Attach or link:
- Public Agentplace agent URL.
- Git repository URL containing source, setup instructions, and test results.
- Public API base URL, for reviewer convenience (never include the API key).

Suggested concise message:

> Hi Nikita,
>
> I've completed the Backend Engineer practical task. The repository includes the TypeScript API, 10 sample products and 10 sample orders, bearer-token authorization, input validation, structured error handling, setup instructions, and automated integration tests.
>
> Agent: [AGENT URL]
> Repository: [REPOSITORY URL]
> API: [PUBLIC API BASE URL]
>
> I've also connected the agent to the API and recorded the required edge-case results in the repository. The API key is stored as a deployment secret and is not included in the repository.
>
> Best,  
> Ritik Mehra

Do not send this email until the API has been deployed, the Agentplace agent exists, and the linked evidence has been collected. Replace every placeholder with a real URL.
