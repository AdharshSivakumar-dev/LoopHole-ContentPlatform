import requests

# Assuming local server is running on 8000
# We need a user to cancel a subscription

# Let's try to find an active subscription for Heisenberg (walter@loophole.com)
# First we need to login to get token
base_url = "http://localhost:8000"

def test_cancel():
    # Login
    print("Logging in...")
    login_res = requests.post(f"{base_url}/auth/login", json={"email": "walter@loophole.com", "password": "sub123"})
    if login_res.status_code != 200:
        print("Login failed")
        return
    
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # Get dashboard
    print("Fetching dashboard...")
    dash_res = requests.get(f"{base_url}/dashboard/user", headers=headers)
    if dash_res.status_code != 200:
        print("Dashboard fetch failed")
        return
    
    active_subs = dash_res.json()["active_subscriptions"]
    if not active_subs:
        print("No active subscriptions found to cancel")
        return
    
    sub_id = active_subs[0]["id"]
    print(f"Attempting to cancel subscription: {sub_id}")
    
    # Cancel
    cancel_res = requests.post(f"{base_url}/subscriptions/{sub_id}/cancel", headers=headers)
    print(f"Cancel Response: {cancel_res.status_code} - {cancel_res.json()}")
    
    if cancel_res.status_code == 200:
        print("Success!")
    else:
        print("Failure!")

if __name__ == "__main__":
    test_cancel()
