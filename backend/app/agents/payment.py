"""
Payment Agent
Handles payment processing with multiple payment methods
"""

from typing import Dict, List, Optional
import logging
from datetime import datetime
import random
import string

logger = logging.getLogger(__name__)


class PaymentAgent:
    """
    Processes payments via multiple methods:
    - Credit/Debit cards
    - UPI
    - Wallets
    - Gift cards
    - In-store POS
    """
    
    def __init__(self):
        # Mock payment methods per user
        self.user_payment_methods: Dict[str, List[Dict]] = {}
        self.transactions: Dict[str, Dict] = {}
        logger.info("💳 Payment Agent initialized")
    
    async def get_payment_methods(self, user_id: str) -> List[str]:
        """Get available payment methods for user"""
        
        # Default payment methods
        methods = [
            "UPI",
            "Credit/Debit Card",
            "Net Banking",
            "Wallets (Paytm, PhonePe)",
            "Cash on Delivery",
            "EMI Options"
        ]
        
        # Add saved methods if available
        if user_id in self.user_payment_methods:
            methods.insert(0, "Saved Payment Methods")
        
        return methods
    
    async def process_payment(
        self,
        user_id: str,
        amount: float,
        payment_method: str,
        payment_details: Optional[Dict] = None
    ) -> Dict:
        """
        Process payment transaction
        
        Args:
            user_id: Customer ID
            amount: Amount to charge
            payment_method: Payment method chosen
            payment_details: Additional payment info
        
        Returns:
            Transaction result
        """
        
        logger.info(f"💰 Processing payment: ₹{amount} for user {user_id}")
        
        # Generate transaction ID
        transaction_id = self._generate_transaction_id()
        
        # Simulate payment processing
        # In production: integrate with Stripe, Razorpay, etc.
        
        # Random success/failure for demo (95% success rate)
        success = random.random() < 0.95
        
        if success:
            transaction = {
                "transaction_id": transaction_id,
                "user_id": user_id,
                "amount": amount,
                "status": "success",
                "payment_method": payment_method,
                "timestamp": datetime.now().isoformat(),
                "gateway_reference": f"GW_{random.randint(100000, 999999)}"
            }
            
            self.transactions[transaction_id] = transaction
            
            logger.info(f"✅ Payment successful: {transaction_id}")
            
            return {
                "success": True,
                "transaction_id": transaction_id,
                "amount": amount,
                "message": "Payment successful!",
                "receipt_url": f"/receipts/{transaction_id}"
            }
        else:
            # Payment failed
            failure_reason = random.choice([
                "Insufficient funds",
                "Card declined",
                "Transaction timeout",
                "Bank server error"
            ])
            
            logger.warning(f"❌ Payment failed: {failure_reason}")
            
            return {
                "success": False,
                "transaction_id": transaction_id,
                "error_code": "PAYMENT_FAILED",
                "message": failure_reason,
                "retry_allowed": True
            }
    
    async def retry_payment(self, transaction_id: str) -> Dict:
        """Retry a failed payment"""
        
        logger.info(f"🔄 Retrying payment: {transaction_id}")
        
        # In production: fetch original transaction details and retry
        return {
            "success": True,
            "message": "Payment retry initiated",
            "new_transaction_id": self._generate_transaction_id()
        }
    
    async def refund_payment(
        self,
        transaction_id: str,
        amount: Optional[float] = None,
        reason: str = "customer_request"
    ) -> Dict:
        """Process refund"""
        
        if transaction_id not in self.transactions:
            return {
                "success": False,
                "message": "Transaction not found"
            }
        
        transaction = self.transactions[transaction_id]
        refund_amount = amount or transaction["amount"]
        
        refund_id = f"REF_{self._generate_transaction_id()}"
        
        logger.info(f"💸 Processing refund: ₹{refund_amount} for {transaction_id}")
        
        return {
            "success": True,
            "refund_id": refund_id,
            "amount": refund_amount,
            "original_transaction": transaction_id,
            "status": "initiated",
            "estimated_days": "5-7 business days",
            "message": f"Refund of ₹{refund_amount} initiated"
        }
    
    async def validate_payment_details(
        self,
        payment_method: str,
        details: Dict
    ) -> Dict:
        """Validate payment details before processing"""
        
        if payment_method == "card":
            # Validate card details (mock)
            required = ["card_number", "expiry", "cvv"]
            missing = [field for field in required if field not in details]
            
            if missing:
                return {
                    "valid": False,
                    "errors": [f"Missing field: {field}" for field in missing]
                }
            
            # Basic card number validation (Luhn algorithm in production)
            card_number = details["card_number"].replace(" ", "")
            if len(card_number) not in [15, 16]:
                return {
                    "valid": False,
                    "errors": ["Invalid card number length"]
                }
        
        return {"valid": True, "message": "Payment details validated"}
    
    async def calculate_emi_options(self, amount: float) -> List[Dict]:
        """Calculate EMI options for given amount"""
        
        emi_plans = []
        
        for months in [3, 6, 9, 12]:
            interest_rate = 0.12  # 12% annual
            monthly_rate = interest_rate / 12
            
            # EMI calculation
            emi = amount * monthly_rate * (1 + monthly_rate)**months / ((1 + monthly_rate)**months - 1)
            total_amount = emi * months
            interest_amount = total_amount - amount
            
            emi_plans.append({
                "tenure_months": months,
                "monthly_emi": round(emi, 2),
                "total_amount": round(total_amount, 2),
                "interest_amount": round(interest_amount, 2),
                "interest_rate": "12% p.a."
            })
        
        return emi_plans
    
    async def save_payment_method(
        self,
        user_id: str,
        payment_method: Dict
    ) -> Dict:
        """Save payment method for future use"""
        
        if user_id not in self.user_payment_methods:
            self.user_payment_methods[user_id] = []
        
        # Mask sensitive info
        masked_method = {
            "id": f"pm_{self._generate_id(8)}",
            "type": payment_method["type"],
            "last_4": payment_method.get("card_number", "")[-4:] if "card_number" in payment_method else None,
            "is_default": len(self.user_payment_methods[user_id]) == 0,
            "added_at": datetime.now().isoformat()
        }
        
        self.user_payment_methods[user_id].append(masked_method)
        
        logger.info(f"💾 Saved payment method for user {user_id}")
        
        return {
            "success": True,
            "payment_method_id": masked_method["id"],
            "message": "Payment method saved securely"
        }
    
    def _generate_transaction_id(self) -> str:
        """Generate unique transaction ID"""
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        random_suffix = ''.join(random.choices(string.digits, k=6))
        return f"TXN{timestamp}{random_suffix}"
    
    def _generate_id(self, length: int = 12) -> str:
        """Generate random ID"""
        return ''.join(random.choices(string.ascii_lowercase + string.digits, k=length))
    
    async def get_transaction_status(self, transaction_id: str) -> Dict:
        """Get status of a transaction"""
        
        if transaction_id in self.transactions:
            return self.transactions[transaction_id]
        
        return {
            "success": False,
            "message": "Transaction not found"
        }
