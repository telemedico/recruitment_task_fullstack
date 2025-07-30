<?php

declare(strict_types=1);

namespace App\Tests\Integration\Controller;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class ExchangeRateControllerTest extends WebTestCase
{
    public function testGetCurrentRates(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/exchange-rates/current');
        
        $this->assertEquals(200, $client->getResponse()->getStatusCode());
        
        $responseData = json_decode($client->getResponse()->getContent(), true);
        
        $this->assertIsArray($responseData);
        $this->assertArrayHasKey('success', $responseData);
        $this->assertTrue($responseData['success']);
        $this->assertArrayHasKey('data', $responseData);
        $this->assertArrayHasKey('timestamp', $responseData);
    }

    public function testGetSupportedCurrencies(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/exchange-rates/currencies');
        
        $this->assertEquals(200, $client->getResponse()->getStatusCode());
        
        $responseData = json_decode($client->getResponse()->getContent(), true);
        
        $this->assertIsArray($responseData);
        $this->assertArrayHasKey('success', $responseData);
        $this->assertTrue($responseData['success']);
        $this->assertArrayHasKey('data', $responseData);
        $this->assertContains('EUR', $responseData['data']);
        $this->assertContains('USD', $responseData['data']);
    }

    public function testGetHistoricalRatesValidCurrency(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/exchange-rates/historical/EUR');
        
        $this->assertEquals(200, $client->getResponse()->getStatusCode());
        
        $responseData = json_decode($client->getResponse()->getContent(), true);
        
        $this->assertIsArray($responseData);
        $this->assertArrayHasKey('success', $responseData);
        $this->assertTrue($responseData['success']);
        $this->assertArrayHasKey('data', $responseData);
        $this->assertArrayHasKey('currency', $responseData['data']);
        $this->assertEquals('EUR', $responseData['data']['currency']);
    }

    public function testGetHistoricalRatesInvalidCurrency(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/exchange-rates/historical/XXX');
        
        $this->assertEquals(400, $client->getResponse()->getStatusCode());
        
        $responseData = json_decode($client->getResponse()->getContent(), true);
        
        $this->assertIsArray($responseData);
        $this->assertArrayHasKey('success', $responseData);
        $this->assertFalse($responseData['success']);
        $this->assertArrayHasKey('error', $responseData);
    }
}
