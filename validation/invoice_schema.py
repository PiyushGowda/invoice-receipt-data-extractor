from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, Field, field_validator, model_validator


class LineItem(BaseModel):
    description: str = Field(..., min_length=1)
    quantity: float = Field(..., gt=0)
    unit_price: float = Field(..., ge=0)
    amount: float = Field(..., ge=0)


class InvoiceExtraction(BaseModel):
    vendor: str = Field(..., min_length=1)
    invoice_number: str = Field(..., min_length=1)
    date: str = Field(..., description="ISO format YYYY-MM-DD")
    line_items: List[LineItem] = Field(..., min_length=1)
    subtotal: Optional[float] = 0.0
    tax: float = Field(..., ge=0)
    total: float = Field(..., gt=0)
    extraction_confidence: Literal["HIGH", "MEDIUM", "LOW"]

    @field_validator("date")
    @classmethod
    def validate_iso_date(cls, value: str) -> str:
        datetime.strptime(value, "%Y-%m-%d")
        return value

    @model_validator(mode="after")
    def verify_line_item_totals(self) -> "InvoiceExtraction":
        items_sum = round(sum(item.amount for item in self.line_items), 2)
        expected_total = round(items_sum + self.tax, 2)
        if abs(expected_total - round(self.total, 2)) > 0.02:
            raise ValueError(
                f"Mismatch: items ({items_sum}) plus tax ({self.tax}) = {expected_total}, "
                f"but total reads {self.total}. Flagged for human review."
            )
        return self
