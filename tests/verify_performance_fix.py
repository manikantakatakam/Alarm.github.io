import asyncio
from playwright.async_api import async_playwright
import os
import http.server
import threading

PORT = 8000

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

def start_server():
    server = http.server.HTTPServer(('localhost', PORT), Handler)
    server.serve_forever()

async def run_test():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        await page.goto(f'http://localhost:{PORT}/index.html')

        # 1. Add an alarm
        # Set time to some value
        await page.fill('#timeInput', '12:34:56')
        await page.click('#add_alarm')

        # Verify it's in the list
        alarm_text = await page.inner_text('.list li label')
        assert '12 : 34 : 56' in alarm_text
        print("Alarm added successfully.")

        # 2. Toggle the alarm
        # Click the bell icon (the one that's currently on)
        await page.click('.bi-bell-fill')
        # Check if it toggled (should have 'off' class added)
        bell_classes = await page.get_attribute('.bi-bell-fill', 'class')
        assert 'off' in bell_classes
        print("Alarm toggled successfully.")

        # Check localStorage to see if it persisted
        ls_value = await page.evaluate('localStorage.getItem("12:34:56")')
        import json
        alarm_obj = json.loads(ls_value)
        assert alarm_obj['completed'] is True
        print("Toggle persisted to localStorage.")

        # 3. Delete the alarm
        await page.click('.bi-trash')
        # Verify list is empty
        list_items = await page.query_selector_all('.list li')
        assert len(list_items) == 0
        print("Alarm deleted successfully.")

        # Verify localStorage is empty for that key
        ls_deleted = await page.evaluate('localStorage.getItem("12:34:56")')
        assert ls_deleted is None
        print("Deletion persisted to localStorage.")

        await browser.close()

if __name__ == "__main__":
    threading.Thread(target=start_server, daemon=True).start()
    asyncio.run(run_test())
