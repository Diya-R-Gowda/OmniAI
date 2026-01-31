"""
WhatsApp Integration API Router
"""

from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel
from typing import Optional

from app.agents.orchestrator import SalesAgent

router = APIRouter()

# Initialize Sales Agent
sales_agent = SalesAgent()


class WhatsAppMessage(BaseModel):
    from_number: str
    message: str
    media_url: Optional[str] = None


@router.post("/webhook")
async def whatsapp_webhook(request: Request):
    """
    Webhook endpoint for receiving WhatsApp messages from Twilio
    """
    
    # Parse Twilio webhook data
    form_data = await request.form()
    
    from_number = form_data.get("From", "").replace("whatsapp:", "")
    message_body = form_data.get("Body", "")
    media_url = form_data.get("MediaUrl0")  # For images
    
    if not from_number or not message_body:
        raise HTTPException(status_code=400, detail="Invalid webhook data")
    
    # Process message with Sales Agent
    response = await sales_agent.process_message(
        user_id=from_number,
        message=message_body,
        channel="whatsapp",
        context={
            "media_url": media_url
        }
    )
    
    # Format response for Twilio
    twiml_response = f"""
    <?xml version="1.0" encoding="UTF-8"?>
    <Response>
        <Message>{response["message"]}</Message>
    </Response>
    """
    
    return Response(content=twiml_response, media_type="application/xml")


@router.post("/send")
async def send_whatsapp_message(message: WhatsAppMessage):
    """
    Send WhatsApp message (for testing)
    """
    
    response = await sales_agent.process_message(
        user_id=message.from_number,
        message=message.message,
        channel="whatsapp"
    )
    
    return response


@router.get("/conversation/{user_id}")
async def get_conversation_history(user_id: str):
    """
    Get conversation history for a user
    """
    
    history = sales_agent.conversation_history.get(user_id, [])
    
    return {
        "user_id": user_id,
        "message_count": len(history),
        "messages": history[-20:]  # Last 20 messages
    }
