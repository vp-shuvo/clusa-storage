# Commercial Lending USA Storage

Upload files, see everything that was uploaded, and share any file with a link.
There is no login: everything is public.

The home page lists only the files uploaded from the same browser (their ids are
kept in local storage). `/all-files` lists everything. It has no link and no
password: anyone who knows the address can see and delete every file.

## Setup

1. Create an S3 bucket. Keep "Block all public access" **on**; the app uses
   short-lived signed URLs.
2. Add this CORS configuration to the bucket (Permissions → CORS), with your
   deployed URL added to `AllowedOrigins`:

   ```json
   [
     {
       "AllowedOrigins": ["http://localhost:3000"],
       "AllowedMethods": ["PUT"],
       "AllowedHeaders": ["*"]
     }
   ]
   ```

3. Create an IAM user with this policy and an access key:

   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": "s3:ListBucket",
         "Resource": "arn:aws:s3:::YOUR_BUCKET"
       },
       {
         "Effect": "Allow",
         "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
         "Resource": "arn:aws:s3:::YOUR_BUCKET/uploads/*"
       }
     ]
   }
   ```

4. Copy `.env.example` to `.env.local` and fill it in.
5. `npm install`, then `npm run dev`.

## Routes

| Route             | What it does                                             |
| ----------------- | -------------------------------------------------------- |
| `/all-files` | Page that lists every file |
| `GET /api/files` | Lists all files, or only those given as `?id=` |
| `POST /api/files` | Returns a signed URL; the browser uploads directly to S3 |
| `DELETE /api/files` | Permanently removes the files with the given `ids` |
| `DELETE /api/files/:id` | Permanently removes a file |
| `GET /f/:id` | Share page with file details and a download button |
| `GET /share?id=:id&id=:id` | Share page that lists several files |
| `GET /f/:id/download` | Redirects to a signed download |
