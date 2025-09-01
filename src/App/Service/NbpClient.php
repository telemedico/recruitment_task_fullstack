<?php
namespace App\Service;

use DateInterval;
use DateTimeImmutable;
use DateTimeInterface;
use GuzzleHttp\Client;
use Symfony\Component\Cache\Adapter\FilesystemAdapter;

class NbpClient
{
    private $http;
    private $cache;

    public function __construct()
    {
        $this->http = new Client(['base_uri' => 'https://api.nbp.pl', 'timeout' => 7]);
        $this->cache = new FilesystemAdapter('nbp', 21600);
    }

    public function getMidForDateOrBefore(string $code, DateTimeInterface $date, int $maxLookbackDays = 10): array
    {
        $code = strtoupper($code);
        $d = DateTimeImmutable::createFromInterface($date);
        for ($i = 0; $i <= $maxLookbackDays; $i++) {
            $try = $d->sub(new DateInterval("P{$i}D"))->format('Y-m-d');
            $key = "mid-{$code}-{$try}";
            $item = $this->cache->getItem($key);
            if ($item->isHit()) return $item->get();
            try {
                $res = $this->http->get("/api/exchangerates/rates/A/{$code}/{$try}/?format=json");
                if ($res->getStatusCode() === 200) {
                    $data = json_decode((string)$res->getBody(), true);
                    $out = [
                        'effectiveDate' => $data['rates'][0]['effectiveDate'],
                        'mid' => (float)$data['rates'][0]['mid'],
                    ];
                    $item->set($out);
                    $this->cache->save($item);
                    return $out;
                }
            } catch (\Throwable $e) {}
        }
        throw new \RuntimeException("No rate");
    }

    public function getSeries(string $code, DateTimeInterface $start, DateTimeInterface $end): array
    {
        $code = strtoupper($code);
        $s = (new DateTimeImmutable($start->format('Y-m-d')))->format('Y-m-d');
        $e = (new DateTimeImmutable($end->format('Y-m-d')))->format('Y-m-d');
        $key = "series-{$code}-{$s}-{$e}";
        $item = $this->cache->getItem($key);
        if ($item->isHit()) return $item->get();
        try {
            $res = $this->http->get("/api/exchangerates/rates/A/{$code}/{$s}/{$e}/?format=json");
            if ($res->getStatusCode() !== 200) return [];
            $data = json_decode((string)$res->getBody(), true);
            $out = [];
            foreach ($data['rates'] ?? [] as $r) {
                $out[] = ['date' => $r['effectiveDate'], 'mid' => (float)$r['mid']];
            }
            $item->set($out);
            $this->cache->save($item);
            return $out;
        } catch (\Throwable $e) {
            return [];
        }
    }
}