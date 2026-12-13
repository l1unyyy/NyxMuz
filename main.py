import sys
from pathlib import Path

from PySide6.QtWidgets import QApplication
from PySide6.QtWebEngineWidgets import QWebEngineView
from PySide6.QtCore import QUrl

BASE_DIR = Path(__file__).resolve().parent # путь к директории проекта
HTML_FILE = BASE_DIR / "frontend" / "index.html" # путь к HTML файлу


app = QApplication(sys.argv)

window = QWebEngineView()

window.setWindowTitle("NyxMuz")
window.resize(1400,800)
window.setFixedSize(1400, 800)

window.load(QUrl.fromLocalFile(str(HTML_FILE)))

window.show()

sys.exit(app.exec())
