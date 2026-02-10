import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { processPayment } from '../lib/teacherApi';
import { CreditCard, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface PaymentGatewayProps {
  open: boolean;
  onClose: () => void;
  billId: number;
  amount: number;
  onPaymentSuccess?: (billId: number, paidAmount: number, paymentToken: string) => void;
}

export function PaymentGateway({ open, onClose, billId, amount,onPaymentSuccess }: PaymentGatewayProps) {
  const [step, setStep] = useState<'form' | 'processing' | 'success'>('form');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [paymentToken, setPaymentToken] = useState('');
  const [amountToPay, setAmountToPay] = useState(amount);

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate
    if (!cardNumber || !cardName || !expiryDate || !cvv) {
      toast.error('Please fill in all card details');
      return;
    }

    if (cardNumber.replace(/\s/g, '').length !== 16) {
      toast.error('Invalid card number');
      return;
    }

    if (cvv.length !== 3) {
      toast.error('Invalid CVV');
      return;
    }

    // Simulate processing
    setStep('processing');

    setTimeout(async () => {
  try {
    const payment = await processPayment({
      billID:billId,
      Amount:amountToPay,
      cardNumber: cardNumber
    });

    setPaymentToken(payment.paymentToken);
    setStep('success');
    toast.success('Payment successful!');

    if (onPaymentSuccess) {
  onPaymentSuccess(billId, amount, payment.paymentToken);
  } 
  } catch (err) {
    toast.error('Payment failed');
    setStep('form');
    console.error(err);
  }
}, 2000);

  };

  const handleClose = () => {
    setStep('form');
    setCardNumber('');
    setCardName('');
    setExpiryDate('');
    setCvv('');
    setPaymentToken('');
    setAmountToPay(amount);
    onClose();
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.slice(0, 2) + '/' + v.slice(2, 4);
    }
    return v;
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Payment Gateway</DialogTitle>
          <DialogDescription>
            Complete your payment securely
          </DialogDescription>
        </DialogHeader>

        {step === 'form' && (
          <form onSubmit={handlePayment} className="space-y-4">
            <Card className="bg-gradient-to-br from-blue-600 to-blue-800 text-white p-6">
              <CardContent className="p-0 space-y-4">
                <div className="flex justify-between items-start">
                  <CreditCard className="w-8 h-8" />
                  <Badge className="bg-white text-blue-800">VISA</Badge>
                </div>
                <div className="text-xl tracking-wider">
                  {cardNumber || '•••• •••• •••• ••••'}
                </div>
                <div className="flex justify-between">
                  <div>
                    <p className="text-xs opacity-75">Card Holder</p>
                    <p className="text-sm">{cardName || 'YOUR NAME'}</p>
                  </div>
                  <div>
                    <p className="text-xs opacity-75">Expires</p>
                    <p className="text-sm">{expiryDate || 'MM/YY'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount to Pay</Label>
              <Input
    id="amount"
    type="number"
    value={amountToPay}
    min={1}
    max={amount}
    onChange={(e) => {
      let val = parseFloat(e.target.value);
      if (isNaN(val)) val = 1;
      if (val < 1) val = 1;
      if (val > amount) val = amount;
      setAmountToPay(val);
    }}
    className="text-lg"
  />
  <p className="text-xs text-gray-600">
    Enter an amount between 1 and Rs {amount.toFixed(2)}
  </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="card-number">Card Number</Label>
              <Input
                id="card-number"
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                placeholder="1234 5678 9012 3456"
                maxLength={19}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="card-name">Card Holder Name</Label>
              <Input
                id="card-name"
                type="text"
                value={cardName}
                onChange={(e) => setCardName(e.target.value.toUpperCase())}
                placeholder="JOHN DOE"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expiry">Expiry Date</Label>
                <Input
                  id="expiry"
                  type="text"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(formatExpiry(e.target.value))}
                  placeholder="MM/YY"
                  maxLength={5}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cvv">CVV</Label>
                <Input
                  id="cvv"
                  type="text"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="123"
                  maxLength={3}
                />
              </div>
            </div>

            <div className="p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-800">
              <strong>Note:</strong> This is a dummy payment gateway for demonstration.
              Use any 16-digit card number for testing.
            </div>

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
              Pay Rs {amount.toFixed(2)}
            </Button>
          </form>
        )}

        {step === 'processing' && (
          <div className="py-12 text-center space-y-4">
            <div className="flex justify-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <div>
              <h3>Processing Payment...</h3>
              <p className="text-sm text-gray-600">Please wait while we process your transaction</p>
            </div>
          </div>
        )}

        {step === 'success' && (
          <div className="py-8 text-center space-y-6">
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
            </div>
            <div>
              <h3 className="text-green-800">Payment Successful!</h3>
              <p className="text-sm text-gray-600">Your payment has been processed</p>
            </div>
            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount Paid:</span>
                  <span>Rs {amountToPay.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Token:</span>
                  <span className="font-mono">{paymentToken}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date:</span>
                  <span>{new Date().toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>
            <Button onClick={handleClose} className="w-full bg-blue-600 hover:bg-blue-700">
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
