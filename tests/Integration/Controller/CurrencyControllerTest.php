<?php

declare(strict_types=1);

namespace Tests\Integration\Controller;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class CurrencyControllerTest extends WebTestCase
{
    public function testGetCurrentRatesEndpoint(): void
    {
        error_reporting(E_ALL & ~E_USER_DEPRECATED);
        $client = static::createClient();
        $client->request('GET', '/api/currencies/current');

        $this->assertResponseIsSuccessful();
        
        $response = $client->getResponse();
        $this->assertJson($response->getContent());
        
        $data = json_decode($response->getContent(), true);
        $this->assertArrayHasKey('success', $data);
        $this->assertArrayHasKey('data', $data);
        
        if ($data['success']) {
            $this->assertIsArray($data['data']);
            
            foreach ($data['data'] as $rate) {
                $this->assertArrayHasKey('code', $rate);
                $this->assertArrayHasKey('currency', $rate);
                $this->assertArrayHasKey('nbpRate', $rate);
                $this->assertArrayHasKey('sellRate', $rate);
                $this->assertArrayHasKey('effectiveDate', $rate);
                
                $this->assertContains($rate['code'], ['EUR', 'USD', 'CZK', 'IDR', 'BRL']);
            }
        }
    }

    public function testGetSupportedCurrenciesEndpoint(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/currencies/supported');

        $this->assertResponseIsSuccessful();
        
        $response = $client->getResponse();
        $this->assertJson($response->getContent());
        
        $data = json_decode($response->getContent(), true);
        $this->assertArrayHasKey('success', $data);
        $this->assertArrayHasKey('data', $data);
        $this->assertTrue($data['success']);
        
        $currencies = $data['data'];
        $this->assertContains('EUR', $currencies);
        $this->assertContains('USD', $currencies);
        $this->assertContains('CZK', $currencies);
        $this->assertContains('IDR', $currencies);
        $this->assertContains('BRL', $currencies);
    }

    public function testGetHistoricalRatesEndpointWithValidParams(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/currencies/history?currency=EUR&date=2025-08-30');

        $this->assertResponseIsSuccessful();
        
        $response = $client->getResponse();
        $this->assertJson($response->getContent());
        
        $data = json_decode($response->getContent(), true);
        $this->assertArrayHasKey('success', $data);
        $this->assertArrayHasKey('data', $data);
    }

    public function testGetHistoricalRatesEndpointWithoutCurrency(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/currencies/history');

        $this->assertResponseStatusCodeSame(400);
        
        $response = $client->getResponse();
        $this->assertJson($response->getContent());
        
        $data = json_decode($response->getContent(), true);
        $this->assertFalse($data['success']);
        $this->assertStringContainsString('Currency parameter is required', $data['error']);
    }

    public function testGetHistoricalRatesEndpointWithInvalidDate(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/currencies/history?currency=EUR&date=invalid-date');

        $this->assertResponseStatusCodeSame(400);
        
        $response = $client->getResponse();
        $this->assertJson($response->getContent());
        
        $data = json_decode($response->getContent(), true);
        $this->assertFalse($data['success']);
        $this->assertStringContainsString('Date must be in YYYY-MM-DD format', $data['error']);
    }

    public function testGetHistoricalRatesEndpointWithUnsupportedCurrency(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/currencies/history?currency=JPY&date=2025-08-30');

        $this->assertResponseStatusCodeSame(400);
        
        $response = $client->getResponse();
        $this->assertJson($response->getContent());
        
        $data = json_decode($response->getContent(), true);
        $this->assertFalse($data['success']);
        $this->assertStringContainsString('Unsupported currency', $data['error']);
    }
}