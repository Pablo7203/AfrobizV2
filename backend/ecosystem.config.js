module.exports = {
  apps: [
    {
      name: "afritech-directus",
      script: "npx",
      args: "directus start",
      cwd: "/var/www/afritech-backend",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      max_memory_restart: "768M",
      env: {
        NODE_ENV: "production",
      },
      error_file: "/var/log/afritech-directus/error.log",
      out_file: "/var/log/afritech-directus/out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
    },
  ],
};
