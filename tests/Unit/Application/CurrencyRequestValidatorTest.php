<?php

declare(strict_types=1);

namespace Tests\Unit\Application;

use App\Application\CurrencyRequestValidator;
use App\Domain\ValueObject\CurrencyCode;
use App\Domain\Factory\CurrencyCodeFactoryInterface;
use PHPUnit\Framework\TestCase;
use PHPUnit\Framework\MockObject\MockObject;

class CurrencyRequestValidatorTest extends TestCase
{
    private CurrencyRequestValidator $validator;
    private MockObject $currencyCodeFactory;

    protected function setUp(): void
    {
        $this->currencyCodeFactory = $this->createMock(CurrencyCodeFactoryInterface::class);
        $this->validator = new CurrencyRequestValidator($this->currencyCodeFactory);
    }

    public function testValidateValidCurrencyCode(): void
    {
        $expectedCurrencyCode = new CurrencyCode('EUR', true);
        
        $this->currencyCodeFactory
            ->expects($this->once())
            ->method('create')
            ->with('EUR')
            ->willReturn($expectedCurrencyCode);

        $result = $this->validator->validateCurrencyCode('EUR');

        $this->assertInstanceOf(CurrencyCode::class, $result);
        $this->assertEquals('EUR', $result->getValue());
    }

    public function testValidateEmptyCurrencyCode(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('Currency parameter is required');

        $this->validator->validateCurrencyCode('');
    }

    public function testValidateNullCurrencyCode(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('Currency parameter is required');

        $this->validator->validateCurrencyCode(null);
    }

    public function testValidateValidDate(): void
    {
        $result = $this->validator->validateDate('2025-08-30');

        $this->assertInstanceOf(\DateTimeImmutable::class, $result);
        $this->assertEquals('2025-08-30', $result->format('Y-m-d'));
    }

    public function testValidateEmptyDateReturnsToday(): void
    {
        $result = $this->validator->validateDate('');

        $this->assertInstanceOf(\DateTimeImmutable::class, $result);
        $this->assertEquals(date('Y-m-d'), $result->format('Y-m-d'));
    }

    public function testValidateInvalidDateFormat(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('Date must be in YYYY-MM-DD format');

        $this->validator->validateDate('30/08/2025');
    }

    public function testValidateInvalidDate(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('Invalid date format');

        $this->validator->validateDate('2025-13-45');
    }
}