This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


## Steps for DB setup
1. Install the Prisma CLI as a development dependency:
    >> npm install prisma --save-dev
2. Initialize Prisma in your project:
    >> npx prisma init
    This will create a prisma folder containing:
     1. schema.prisma: The Prisma schema file where you define your database schema.
     2. .env: A file for your database connection string.
3. Configure the Database:
    1. Open the .env file and update the DATABASE_URL with your database connection string. 
       Example for PostgreSQL:
        >> DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/mydatabase?schema=public"
    2. Install the corresponding database client. For example:
        >> npm install @prisma/client
4. Generate Prisma Client:
    Run the following command to generate the Prisma Client:
       >> npx prisma generate
5. Run Migrations:
    Save the schema to your database by creating a migration:
      >> npx prisma migrate dev --name init

6. If you modify anything in the schema. Follow the below steps:
    1. Create a Migration:
        >> npx prisma migrate dev --name update_schema
    2. Generate the Updated Prisma Client:
        >> npx prisma generate

## Commands for prisma to reset and stop.
1.Stop All Running Node Processes:
   >> taskkill /IM node.exe /F
2.resets database by -Dropping all tables, Reapplying migrations:
   >> npx prisma migrate reset

## Steps for Running Redis Server
1. Download the Redis binary for your operating system from the [Redis official website](https://redis.io/download).

2. Extract the downloaded file and navigate to the extracted folder:
    >> tar xzf redis-stable.tar.gz
    >> cd redis-stable

3. Build Redis:
    >> make

4. Start the Redis server:
    >> src/redis-server

5. Optionally, start the Redis CLI to interact with the server:
    >> src/redis-cli

## Steps for Running Redis Server in Docker
1. Pull the Redis Docker image:
    >> docker pull redis

2. Run the Redis server in a Docker container:
    >> docker run --name redis -p 6379:6379 -d redis
