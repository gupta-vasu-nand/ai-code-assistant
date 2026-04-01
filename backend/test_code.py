"""
Calculator Module - A simple calculator with basic operations
"""

def add(a, b):
    """Add two numbers and return the result"""
    return a + b

def subtract(a, b):
    """Subtract b from a and return the result"""
    return a - b

def multiply(a, b):
    """Multiply two numbers and return the result"""
    return a * b

def divide(a, b):
    """
    Divide a by b and return the result
    Raises ValueError if b is zero
    """
    if b == 0:
        raise ValueError("Cannot divide by zero")
    return a / b

class Calculator:
    """Advanced calculator class with state"""
    
    def __init__(self):
        self.result = 0
        self.history = []
    
    def calculate(self, operation, a, b=None):
        """
        Perform calculation based on operation
        Supports: 'add', 'subtract', 'multiply', 'divide'
        """
        if operation == 'add':
            self.result = add(a, b)
        elif operation == 'subtract':
            self.result = subtract(a, b)
        elif operation == 'multiply':
            self.result = multiply(a, b)
        elif operation == 'divide':
            self.result = divide(a, b)
        else:
            raise ValueError(f"Unknown operation: {operation}")
        
        self.history.append({
            'operation': operation,
            'a': a,
            'b': b,
            'result': self.result
        })
        
        return self.result
    
    def get_history(self):
        """Return calculation history"""
        return self.history
    
    def clear_history(self):
        """Clear calculation history"""
        self.history = []
        self.result = 0
        return True
    
    def get_last_result(self):
        """Return the last calculation result"""
        return self.result