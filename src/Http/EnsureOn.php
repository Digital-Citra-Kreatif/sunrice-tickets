<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Http;

use Closure;
use Illuminate\Http\Request;
use Sunrice\Tickets\Tickets;
use Symfony\Component\HttpFoundation\Response;

/**
 * While tickets are off their pages aren't there.
 *
 * @internal
 */
final class EnsureOn
{
    /** @param  Closure(Request): Response  $next */
    public function handle(Request $request, Closure $next): Response
    {
        abort_unless(Tickets::areOn(), 404);

        return $next($request);
    }
}
