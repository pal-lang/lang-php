; Survey's environmentReads queries for PHP (optional): reads of an environment variable by a literal name.
; @env is the site, @env.name the variable's name.

; getenv('NAME')
((function_call_expression function: (name) @_f arguments: (arguments . (argument (string (string_content) @env.name)))) @env
 (#eq? @_f "getenv"))
((function_call_expression function: (name) @_f arguments: (arguments . (argument (encapsed_string (string_content) @env.name)))) @env
 (#eq? @_f "getenv"))

; $_ENV['NAME'], $_SERVER['NAME']
((subscript_expression (variable_name (name) @_v) (string (string_content) @env.name)) @env
 (#any-of? @_v "_ENV" "_SERVER"))
