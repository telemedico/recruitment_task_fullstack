<?php

declare(strict_types=1);

namespace Tests\Unit\Domain\ValueObject;

use App\Domain\Exception\UnsupportedCurrencyException;
use App\Domain\ValueObject\CurrencyCode;
use PHPUnit\Framework\TestCase;

class CurrencyCodeTest extends TestCase
{
    public function testCanCreateSupportedCurrency(): void
    {
        $code = new CurrencyCode('EUR', true);
        
        $this->assertEquals('EUR', $code->getValue());
        $this->assertTrue($code->isPremium());
    }

    public function testCanCreateNonPremiumCurrency(): void
    {
        $code = new CurrencyCode('CZK', false);
        
        $this->assertEquals('CZK', $code->getValue());
        $this->assertFalse($code->isPremium());
    }

    public function testEqualityComparison(): void
    {
        $code1 = new CurrencyCode('EUR', true);
        $code2 = new CurrencyCode('EUR', true);
        $code3 = new CurrencyCode('USD', true);

        $this->assertTrue($code1->equals($code2));
        $this->assertFalse($code1->equals($code3));
    }
}