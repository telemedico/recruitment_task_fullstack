<?php
namespace App\Service;

class RateService
{
    public const SUPPORTED = ['EUR','USD','CZK','IDR','BRL'];

    private $nbp;
    private $calc;

    public function __construct(NbpClient $nbp, RateCalculator $calc)
    {
        $this->nbp = $nbp;
        $this->calc = $calc;
    }

    public function listForDate($date)
    {
        $out = [];
        foreach (self::SUPPORTED as $code) {
            $rate = $this->nbp->getMidForDateOrBefore($code, $date);
            $sp = $this->calc->compute($code, $rate['mid']);
            $out[] = [
                'code' => $code,
                'mid' => $rate['mid'],
                'buy' => $sp['buy'],
                'sell' => $sp['sell'],
                'effectiveDate' => $rate['effectiveDate'],
            ];
        }
        return $out;
    }

    public function history($code, $date, $days = 14)
    {
        $code = strtoupper($code);
        if (!in_array($code, self::SUPPORTED, true)) {
            throw new \InvalidArgumentException('Unsupported currency');
        }
        $end = (new \DateTimeImmutable($date->format('Y-m-d')))->sub(new \DateInterval('P1D'));
        $start = $end->sub(new \DateInterval('P'.($days-1).'D'));
        $series = $this->nbp->getSeries($code, $start, $end);
        $byDate = [];
        foreach ($series as $r) {
            $byDate[$r['date']] = $r['mid'];
        }
        $cursor = $start;
        $lastMid = null;
        $out = [];
        while ($cursor <= $end) {
            $k = $cursor->format('Y-m-d');
            if (isset($byDate[$k])) {
                $lastMid = $byDate[$k];
            }
            if ($lastMid === null) {
                $fb = $this->nbp->getMidForDateOrBefore($code, $cursor);
                $lastMid = $fb['mid'];
            }
            $sp = $this->calc->compute($code, $lastMid);
            $out[] = ['date' => $k, 'mid' => $lastMid, 'buy' => $sp['buy'], 'sell' => $sp['sell']];
            $cursor = $cursor->add(new \DateInterval('P1D'));
        }
        return $out;
    }
}