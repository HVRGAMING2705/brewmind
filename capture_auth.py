import json
import time
from playwright.sync_api import sync_playwright

def main():
    print("Launching browser for authentication...")
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False)
        context = browser.new_context()
        page = context.new_page()
        
        # Go to the login page
        print("Please log in to BrewContent. Waiting for login to complete...")
        page.goto("https://app.brewcontent.ai/login")
        
        # Wait until the URL changes from the login page, indicating success
        try:
            # We wait for the URL to NOT be the login page
            page.wait_for_url(lambda url: "login" not in url, timeout=120000)
            print(f"Login detected! Current URL: {page.url}")
            
            # Wait a few seconds for all cookies/localStorage to settle
            time.sleep(3)
            
            # Save the complete auth state (cookies, localStorage, sessionStorage)
            context.storage_state(path="auth_state.json")
            print("Authentication state successfully saved to auth_state.json")
            
        except Exception as e:
            print(f"Authentication failed or timed out: {e}")
        
        finally:
            browser.close()

if __name__ == "__main__":
    main()
