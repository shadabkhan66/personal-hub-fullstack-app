import socket
import subprocess
import sys
import time

# hi
# ================= CONFIGURATION =================
CONTAINER_NAME = "exp_track-db-1"
DB_PORT = 5432

BACKEND_PATH = "/home/shadab_unix/document/project/java_spring/finance_tracker/personal-hub-fullstack-app/backend"
FRONTEND_PATH = "/home/shadab_unix/document/project/java_spring/finance_tracker/personal-hub-fullstack-app/frontend"
# =================================================


def wait_for_postgres(port: int = DB_PORT, timeout: int = 30) -> bool:
    """Wait until PostgreSQL accepts TCP connections on localhost:5432."""
    deadline = time.time() + timeout
    while time.time() < deadline:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.settimeout(1)
            if sock.connect_ex(("127.0.0.1", port)) == 0:
                return True
        time.sleep(0.5)
    return False


def start():
    # 1. Start PostgreSQL container
    print(f"🐘 Starting Docker container '{CONTAINER_NAME}'...")
    subprocess.run(["docker", "start", CONTAINER_NAME], check=True)

    print("⏳ Waiting for PostgreSQL on port 5432...")
    if not wait_for_postgres():
        print("❌ PostgreSQL timed out.")
        sys.exit(1)
    print("✅ PostgreSQL is ready!")

    # 2. Define each Windows Terminal tab cleanly
    tabs = [
        ("🍃 Spring Boot", "#2E7D32", BACKEND_PATH, "mvn spring-boot:run; exec bash"),
        (
            "⚡ Vite UI",
            "#6A1B9A",
            FRONTEND_PATH,
            "echo '⏳ Waiting for Spring Boot...'; "
            "until curl -s http://localhost:8080/api/bills > /dev/null; do sleep 1; done; "
            "npm run dev -- --host; exec bash",
        ),
        ("📝 Nvim: Backend", "#1565C0", BACKEND_PATH, "nvim .; exec bash"),
        ("📝 Nvim: Frontend", "#00838F", FRONTEND_PATH, "nvim .; exec bash"),
        (
            "🐘 DB Logs",
            "#455A64",
            "/home/shadab_unix",
            f"docker logs -f --tail 50 {CONTAINER_NAME}; exec bash",
        ),
    ]

    # 3. Build wt.exe argument list (escaping ';' as '\;' for wt.exe)
    wt_cmd = ["wt.exe", "-w", "0"]
    for index, (title, color, path, cmd) in enumerate(tabs):
        if index > 0:
            wt_cmd.append(";")
        wt_cmd.extend(
            [
                "new-tab",
                "--title",
                title,
                "--tabColor",
                color,
                "wsl.exe",
                "--cd",
                path,
                "bash",
                "-ic",
                cmd.replace(";", r"\;"),
            ]
        )

    print("🚀 Opening 5 Windows Terminal tabs...")
    subprocess.Popen(wt_cmd)
    print("✅ Done! Happy coding.")


def stop():
    print(f"🛑 Stopping Docker container '{CONTAINER_NAME}'...")
    subprocess.run(["docker", "stop", CONTAINER_NAME], check=False)
    print("✅ Container stopped.")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "stop":
        stop()
    else:
        start()
