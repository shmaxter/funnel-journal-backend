# Deployment

## Heroku Backend

```bash
heroku create your-journal-api
heroku config:set MONGODB_URI="mongodb+srv://..."
heroku config:set JWT_SECRET="$(openssl rand -hex 32)"
heroku config:set CLIENT_ORIGIN="https://journal.yourdomain.com"
heroku config:set OPENAI_API_KEY="sk-..." # optional
git push heroku main
```

## Cloudflare DNS

1. In Heroku, add your custom domain.
2. Copy the Heroku DNS target.
3. In Cloudflare DNS, create a `CNAME` record:
   - Name: `journal-api`
   - Target: Heroku DNS target
   - Proxy: DNS only unless Heroku SSL is already verified with proxying.
4. Set `VITE_API_BASE_URL` in the frontend to `https://journal-api.yourdomain.com/api`.

## Safety Checklist

- `.env` is ignored.
- Use a separate Mongo database from any production app.
- Set `CLIENT_ORIGIN` to your deployed frontend URL.
- Rotate `JWT_SECRET` if it was ever committed or shared.
