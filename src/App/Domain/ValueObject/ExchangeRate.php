<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

final class ExchangeRate
{
    private float $value;

    public function __construct(float $value)
    {
        if ($value <= 0) {
            throw new \InvalidArgumentException('Exchange rate must be positive');
        }
        
        $this->value = round($value, 4);
    }

    public function getValue(): float
    {
        return $this->value;
    }

    public function add(float $margin): self
    {
        return new self($this->value + $margin);
    }

    public function subtract(float $margin): self
    {
        return new self($this->value - $margin);
    }

    public function equals(ExchangeRate $other): bool
    {
        return abs($this->value - $other->value) < 0.0001;
    }

    public function __toString(): string
    {
        return number_format($this->value, 4);
    }
}