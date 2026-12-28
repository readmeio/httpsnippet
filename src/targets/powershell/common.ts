import type { Converter } from '../index.js';

import { CodeBuilder } from '../../helpers/code-builder.js';
import { escapeString } from '../../helpers/escape.js';
import { getHeader } from '../../helpers/headers.js';

export type PowershellCommand = 'Invoke-RestMethod' | 'Invoke-WebRequest';

/**
 * Write a literal string. Two quotes are an escaped quote, and PowerShell also reads curly single quotes as quotes.
 */
const quote = (value: any) => `'${String(value).replace(/['\u2018-\u201B]/g, '$&$&')}'`;

/**
 * Escape a string for double quotes, in which `$` starts a variable or expression.
 */
const escapeForDoubleQuotes = (value: any) => escapeString(value, { escapeChar: '`' }).replace(/\$/g, '`$&');

export const generatePowershellConvert = (command: PowershellCommand): Converter<object> => {
  const convert: Converter<object> = ({ method, headersObj, cookies, uriObj, fullUrl, postData, allHeaders }) => {
    const { push, join } = new CodeBuilder();
    const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'];

    if (!methods.includes(method.toUpperCase())) {
      return 'Method not supported';
    }

    const commandOptions = [];

    // Add headers, including the cookies
    const headers = Object.keys(headersObj);

    // construct headers
    if (headers.length) {
      push('$headers=@{}');
      headers.forEach(key => {
        if (key !== 'connection') {
          // Not allowed
          push(`$headers.Add("${key}", "${escapeForDoubleQuotes(headersObj[key])}")`);
        }
      });
      commandOptions.push('-Headers $headers');
    }

    // construct cookies
    if (cookies.length) {
      push('$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession');

      cookies.forEach(cookie => {
        push('$cookie = New-Object System.Net.Cookie');

        push(`$cookie.Name = ${quote(cookie.name)}`);
        push(`$cookie.Value = ${quote(cookie.value)}`);
        push(`$cookie.Domain = '${uriObj.host}'`);

        push('$session.Cookies.Add($cookie)');
      });
      commandOptions.push('-WebSession $session');
    }

    if (postData.text) {
      const contentType = getHeader(allHeaders, 'content-type');
      if (contentType) {
        commandOptions.push(`-ContentType ${quote(contentType)}`);
      }
      commandOptions.push(`-Body ${quote(postData.text)}`);
    }

    push(`$response = ${command} -Uri ${quote(fullUrl)} -Method ${method} ${commandOptions.join(' ')}`.trim());
    return join();
  };
  return convert;
};
