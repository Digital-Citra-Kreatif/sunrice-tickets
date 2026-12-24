<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Http;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Users\Impersonation;
use Symfony\Component\HttpFoundation\Response;

/**
 * On every route that writes: who uses the panel as somebody else can only
 * look. It says the same about every ticket, found or not.
 *
 * @internal
 */
final class RefuseImpersonation
{
    public function __construct(private readonly Impersonation $impersonation) {}

    /** @param  Closure(Request): Response  $next */
    public function handle(Request $request, Closure $next): Response
    {
        if ($this->impersonation->active()) {
            throw ValidationException::withMessages(['body' => __('You are using the panel as someone else, so you can only look.')]);
        }

        return $next($request);
    }
}
