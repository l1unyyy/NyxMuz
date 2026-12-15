import sys
from pathlib import Path
from PySide6.QtGui import QIcon
from PySide6.QtWidgets import QApplication
from PySide6.QtWebEngineWidgets import QWebEngineView
from PySide6.QtCore import QUrl
import ctypes
import sys

BASE_DIR = Path(__file__).resolve().parent # путь к директории проекта
HTML_FILE = BASE_DIR / "frontend" / "index.html" # путь к HTML файлу

DWMWA_CAPTION_COLOR = 35

app = QApplication(sys.argv)

window = QWebEngineView()

window.setWindowTitle("NyxMuz")
window.resize(1400,800)
window.setFixedSize(1400, 800)
window.setWindowIcon(QIcon())
window.load(QUrl.fromLocalFile(str(HTML_FILE)))
window.setWindowIcon(QIcon("frontend/image/icon.png"))
window.show()

if sys.platform == "win32":
    ctypes.windll.dwmapi.DwmSetWindowAttribute(
        int(window.winId()),
        DWMWA_CAPTION_COLOR,
        ctypes.byref(ctypes.c_int(0x00111111)),
        ctypes.sizeof(ctypes.c_int)
    )

sys.exit(app.exec())
