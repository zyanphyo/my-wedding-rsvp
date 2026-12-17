# Google Apps Script API

Lightweight public API that reads/writes the wedding Google Sheet.

## 1. Create the spreadsheet

Create a Google Sheet with two tabs:

### RSVPs

| id | guest_name | attendance | guest_count | message | submitted_at |
| --- | --- | --- | --- | --- | --- |

### Wishes

| id | guest_name | wish_message | status | submitted_at | approved_at |
| --- | --- | --- | --- | --- | --- |

`status` values: `pending` | `approved` | `rejected`

## 2. Add the script

1. Open the sheet → **Extensions → Apps Script**
2. Replace the default code with [`Code.gs`](Code.gs)
3. If the script is not container-bound, set `SPREADSHEET_ID` in `Code.gs`
4. Save

## 3. Deploy as a web app

1. **Deploy → New deployment**
2. Type: **Web app**
3. Execute as: **Me**
4. Who has access: **Anyone**
5. Deploy and copy the web app URL

Paste that URL into [`../js/config.js`](../js/config.js) as `apiUrl`.

## 4. Test

### GET approved wishes

Open in a browser:

```
https://script.google.com/macros/s/XXXX/exec?action=getWishes
```

### POST RSVP

```bash
curl -L -X POST \
  -H "Content-Type: text/plain;charset=utf-8" \
  -d '{"action":"submitRsvp","guest_name":"Test Guest","attendance":"accepted","guest_count":2,"message":"Congrats!"}' \
  "https://script.google.com/macros/s/XXXX/exec"
```

### POST wish

```bash
curl -L -X POST \
  -H "Content-Type: text/plain;charset=utf-8" \
  -d '{"action":"submitWish","guest_name":"Test Guest","wish_message":"Wishing you a lifetime of love!"}' \
  "https://script.google.com/macros/s/XXXX/exec"
```

## 5. Wishes

New wishes are saved as `approved` and show on the site immediately.  
You can still set `status` to `rejected` in the sheet to hide a wish.

After changing `Code.gs`, redeploy the web app (**New version**).

## Security limitations

- The web app URL is public; anyone who has it can submit RSVPs and wishes.
- Do not store secrets or private guest contact data you are unwilling to expose via a public form.
- Apps Script quotas apply; LockService reduces write collisions but does not stop spam.
- Redeploy after script changes (**New version**).
