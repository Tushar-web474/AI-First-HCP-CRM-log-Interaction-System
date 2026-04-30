from app.agent import agent_executor

# Simulating a user chat
user_input = "I just had a great meeting with Dr. Sharma. He is very positive about the new API."

print("Sending to AI Agent...")
for chunk in agent_executor.stream({"messages": [("user", user_input)]}):
    print(chunk)