<?php

namespace Integration;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class RateApiTest extends WebTestCase
{
    public function testRates(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/rates?date=2025-09-01');
        $this->assertResponseIsSuccessful();
        $data = json_decode($client->getResponse()->getContent(), true);

        $this->assertIsArray($data);
        $codes = array_column($data, 'code');
        sort($codes);
        $this->assertSame(['BRL','CZK','EUR','IDR','USD'], $codes);

        $by = [];
        foreach ($data as $row) $by[$row['code']] = $row;

        foreach (['EUR','USD'] as $c) {
            $this->assertArrayHasKey('buy', $by[$c]);
            $this->assertNotNull($by[$c]['buy']);
            $this->assertIsNumeric($by[$c]['buy']);
            $this->assertIsNumeric($by[$c]['sell']);
            $this->assertIsNumeric($by[$c]['mid']);
            $this->assertRegExp('/^\d{4}-\d{2}-\d{2}$/', $by[$c]['effectiveDate']);
        }

        foreach (['CZK','IDR','BRL'] as $c) {
            $this->assertArrayHasKey('buy', $by[$c]);
            $this->assertNull($by[$c]['buy']);
            $this->assertIsNumeric($by[$c]['sell']);
            $this->assertIsNumeric($by[$c]['mid']);
            $this->assertRegExp('/^\d{4}-\d{2}-\d{2}$/', $by[$c]['effectiveDate']);
        }
    }

    public function testHistory(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/history/EUR?date=2025-09-01&days=14');
        $this->assertResponseIsSuccessful();
        $data = json_decode($client->getResponse()->getContent(), true);

        $this->assertIsArray($data);
        $this->assertCount(14, $data);

        $prev = null;
        foreach ($data as $row) {
            $this->assertArrayHasKey('date', $row);
            $this->assertRegExp('/^\d{4}-\d{2}-\d{2}$/', $row['date']);
            $this->assertIsNumeric($row['mid']);
            $this->assertIsNumeric($row['sell']);
            $this->assertArrayHasKey('buy', $row);
            $this->assertNotNull($row['buy']);
            if ($prev !== null) {
                $this->assertTrue($row['date'] >= $prev);
            }
            $prev = $row['date'];
        }

        $this->assertSame('2025-08-18', $data[0]['date']);
        $this->assertSame('2025-08-31', $data[13]['date']);
    }
}