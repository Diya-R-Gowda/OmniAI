import asyncio
from app.agents.orchestrator import SalesAgent

async def test():
    agent = SalesAgent()
    result = await agent.process_message(
        user_id="test123",
        message="Show me black blazers",
        channel="web",
        context={}
    )
    
    print("\n=== ORCHESTRATOR RESULT ===")
    print(f"Message: {result.get('message', '')[:100]}")
    print(f"Products: {len(result.get('products', []))}")
    print(f"Intent: {result.get('intent')}")
    print(f"Agents used: {result.get('agents_used')}")
    
    if result.get('products'):
        print(f"\nFirst product: {result['products'][0]}")
    else:
        print("\n⚠️ NO PRODUCTS IN RESULT!")
    
    return result

if __name__ == "__main__":
    result = asyncio.run(test())
