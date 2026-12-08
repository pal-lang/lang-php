; Declarations and visibility.
(function_definition name: (name) @name @public) @definition.function
(method_declaration name: (name) @name @public) @definition.method
(method_declaration (visibility_modifier) @_visibility name: (name) @name @private
  (#match? @_visibility "^(private|protected)$"))
(class_declaration name: (name) @name @public) @definition.class
(interface_declaration name: (name) @name @public) @definition.interface
(enum_declaration name: (name) @name @public) @definition.enum
[
  (class_declaration name: (name) @name (base_clause (_) @base))
  (class_declaration name: (name) @name (class_interface_clause (_) @base))
  (interface_declaration name: (name) @name (base_clause (_) @base))
  (enum_declaration name: (name) @name (class_interface_clause (_) @base))
]
(property_declaration (property_element name: (variable_name (name) @name))) @definition.field
(property_declaration (property_element name: (variable_name (name) @name) default_value: (_) @value))
(property_declaration (property_element name: (variable_name (name) @name @public)))
(property_declaration (visibility_modifier) @_visibility (property_element name: (variable_name (name) @name @private))
  (#match? @_visibility "^(private|protected)$"))
; A property's written type: `$this->repo->save()` reaches that class's method. A promoted constructor parameter
; (`protected PageRepo $pageRepo`) is a field of the class too.
(property_declaration type: [(named_type) @return.type (optional_type (named_type) @return.type)] (property_element name: (variable_name (name) @name)))
(property_promotion_parameter name: (variable_name (name) @name @public)) @definition.field
(property_promotion_parameter (visibility_modifier) @_visibility name: (variable_name (name) @name @private)
  (#match? @_visibility "^(private|protected)$"))
(property_promotion_parameter type: [(named_type) @return.type (optional_type (named_type) @return.type)] name: (variable_name (name) @name))
(const_declaration (const_element . (name) @name @public (_) @value)) @definition.variable
(const_declaration (visibility_modifier) @_visibility (const_element . (name) @name @private)
  (#match? @_visibility "^(private|protected)$"))
(enum_case name: (name) @name @public value: (_)? @value) @definition.enum_member

; Named function bindings.
(assignment_expression left: (variable_name (name) @name)
  right: [(anonymous_function) (arrow_function)]) @definition.function

; Parameters, return types, and value returns.
[
  (function_definition name: (name) @name parameters: (formal_parameters [
      (simple_parameter type: (_)? @param.type name: (variable_name (name) @param.name) default_value: (_)? @param.default)
      (variadic_parameter type: (_)? @param.type name: (variable_name (name) @param.name)) @param.rest
      (property_promotion_parameter type: (_)? @param.type
        name: [(variable_name (name) @param.name) (by_ref (variable_name (name) @param.name))] default_value: (_)? @param.default)
    ]))
  (method_declaration name: (name) @name parameters: (formal_parameters [
      (simple_parameter type: (_)? @param.type name: (variable_name (name) @param.name) default_value: (_)? @param.default)
      (variadic_parameter type: (_)? @param.type name: (variable_name (name) @param.name)) @param.rest
      (property_promotion_parameter type: (_)? @param.type
        name: [(variable_name (name) @param.name) (by_ref (variable_name (name) @param.name))] default_value: (_)? @param.default)
    ]))
  (assignment_expression left: (variable_name (name) @name)
    right: [(anonymous_function parameters: (formal_parameters [
      (simple_parameter type: (_)? @param.type name: (variable_name (name) @param.name) default_value: (_)? @param.default)
      (variadic_parameter type: (_)? @param.type name: (variable_name (name) @param.name)) @param.rest
      (property_promotion_parameter type: (_)? @param.type
        name: [(variable_name (name) @param.name) (by_ref (variable_name (name) @param.name))] default_value: (_)? @param.default)
    ]))
            (arrow_function parameters: (formal_parameters [
      (simple_parameter type: (_)? @param.type name: (variable_name (name) @param.name) default_value: (_)? @param.default)
      (variadic_parameter type: (_)? @param.type name: (variable_name (name) @param.name)) @param.rest
      (property_promotion_parameter type: (_)? @param.type
        name: [(variable_name (name) @param.name) (by_ref (variable_name (name) @param.name))] default_value: (_)? @param.default)
    ]))])
]
[
  (function_definition name: (name) @name return_type: (_) @return.type)
  (method_declaration name: (name) @name return_type: (_) @return.type)
  (assignment_expression left: (variable_name (name) @name)
    right: [(anonymous_function return_type: (_) @return.type)
            (arrow_function return_type: (_) @return.type)])
]
(return_statement (_) @return.value)
(arrow_function body: (_) @return.value)

; Reads and statically spelled references. Dynamic member names are excluded.
(variable_name (name) @reference.name)
(function_call_expression function: (name) @reference.call arguments: (arguments (argument)* @reference.argument))
; A class built in place (`new Account($owner)`): a call of the class, so of its constructor.
(object_creation_expression [(name) (qualified_name)] @reference.call (arguments (argument)* @reference.argument))
(object_creation_expression [(name) (qualified_name)] @reference.call .)
[
  (member_call_expression object: [(variable_name) (member_access_expression) (nullsafe_member_access_expression)] @reference.receiver
    name: (name) @reference.call arguments: (arguments (argument)* @reference.argument))
  (nullsafe_member_call_expression object: [(variable_name) (member_access_expression) (nullsafe_member_access_expression)] @reference.receiver
    name: (name) @reference.call arguments: (arguments (argument)* @reference.argument))
  (scoped_call_expression scope: (name) @reference.receiver
    name: (name) @reference.call arguments: (arguments (argument)* @reference.argument))
]
; A method called on what a function returns (`make($config)->run()`): `run` on that call's result (`@reference.result`),
; which is a site of its own.
[
  (member_call_expression object: (function_call_expression function: (name) @reference.receiver) @reference.result
    name: (name) @reference.call arguments: (arguments (argument)* @reference.argument))
  (nullsafe_member_call_expression object: (function_call_expression function: (name) @reference.receiver) @reference.result
    name: (name) @reference.call arguments: (arguments (argument)* @reference.argument))
]
((scoped_call_expression scope: (relative_scope) @reference.receiver
  name: (name) @reference.call arguments: (arguments (argument)* @reference.argument))
  (#eq? @reference.receiver "self"))
[
  (member_access_expression object: [(variable_name) (member_access_expression) (nullsafe_member_access_expression)] @reference.receiver name: (name) @reference.access)
  (nullsafe_member_access_expression object: [(variable_name) (member_access_expression) (nullsafe_member_access_expression)] @reference.receiver name: (name) @reference.access)
]

; Namespace imports, including grouped imports.
(namespace_use_declaration (namespace_use_clause (qualified_name prefix: (namespace_name) @import.module (name) @import.name) alias: (name)? @import.local)) @import
(namespace_use_declaration (namespace_use_clause . (name) @import.module alias: (name)? @import.local)) @import
(namespace_use_declaration (namespace_name) @import.module body: (namespace_use_group (namespace_use_clause . (name) @import.name alias: (name)? @import.local))) @import

; Standalone proof units and the PHPUnit naming and attribute conventions.
((function_definition name: (name) @test.title) @test.unit (#match? @test.title "^test_"))
((class_declaration name: (name) @test.title) @test.group (#match? @test.title "Test$"))
((method_declaration name: (name) @test.title) @test.unit (#match? @test.title "^test"))
(method_declaration attributes: (attribute_list (attribute_group (attribute [(name) (qualified_name)] @_attribute)))
  name: (name) @test.title
  (#match? @_attribute "(^|\\\\)Test$")) @test.unit

; A throw (`throw new AuthorizationException(...)`): where the code refuses.
(throw_expression) @raise

; A name bound to a construction (`$relay = new Relay($env)`): a call through it is that class's method.
(assignment_expression left: (variable_name (name) @local.name) right: (object_creation_expression [(name) (qualified_name)] @local.class))
; A name bound to a call (`$client = make_client()`): what the callee's written return type names.
(assignment_expression left: (variable_name (name) @local.name) right: (function_call_expression function: [(name) (qualified_name)] @local.type))
; A name bound to a literal (`$cache = []`): the language's own type, by the plugin's `literalTypes`.
(assignment_expression left: (variable_name (name) @local.name) right: (_) @local.literal)
; Any other binding (`$manager = $result->manager`): bound there, to a value PAL may not type.
(assignment_expression left: (variable_name (name) @local.name) right: (_) @local.value)
; Either-or values (`$c ? $a : new Manager()`, `$a ?? new Manager()`): each branch is one value the name may hold.
(assignment_expression left: (variable_name (name) @local.name) right: (conditional_expression body: (_) @local.branch))
(assignment_expression left: (variable_name (name) @local.name) right: (conditional_expression alternative: (_) @local.branch))
(assignment_expression left: (variable_name (name) @local.name) right: (conditional_expression body: (object_creation_expression [(name) (qualified_name)] @local.class) @local.branch))
(assignment_expression left: (variable_name (name) @local.name) right: (conditional_expression alternative: (object_creation_expression [(name) (qualified_name)] @local.class) @local.branch))
((assignment_expression left: (variable_name (name) @local.name) right: (binary_expression left: (_) @local.branch operator: _ @_op)) (#any-of? @_op "??" "?:"))
((assignment_expression left: (variable_name (name) @local.name) right: (binary_expression operator: _ @_op right: (_) @local.branch)) (#any-of? @_op "??" "?:"))
((assignment_expression left: (variable_name (name) @local.name) right: (binary_expression left: (object_creation_expression [(name) (qualified_name)] @local.class) @local.branch operator: _ @_op)) (#any-of? @_op "??" "?:"))
((assignment_expression left: (variable_name (name) @local.name) right: (binary_expression operator: _ @_op right: (object_creation_expression [(name) (qualified_name)] @local.class) @local.branch)) (#any-of? @_op "??" "?:"))
; An attribute of the receiver bound in a method (`$this->client = new Client()`).
((assignment_expression left: (member_access_expression object: (variable_name (name) @_this) name: (name)) @local.name
  right: (object_creation_expression [(name) (qualified_name)] @local.class))
 (#eq? @_this "this"))
((assignment_expression left: (member_access_expression object: (variable_name (name) @_this) name: (name)) @local.name right: (_) @local.literal)
 (#eq? @_this "this"))
; A name bound to a literal (`$target = "/login?{$query}"`, `const ADMIN = "admin";`): core keeps it when it is
; the name's one binding in its function, or at file level.
(assignment_expression left: (variable_name (name) @local.name) right: [(string) (encapsed_string) (integer) (float) (boolean)] @local.text)
(const_declaration (const_element (name) @local.name [(string) (encapsed_string) (integer) (float) (boolean)] @local.text))
; Every other way a name is bound (`.=`, `++`, a loop's variables, a list, a reference, a caught error), so a name bound
; twice holds no single literal.
(augmented_assignment_expression left: (variable_name (name) @local.bound))
(update_expression argument: (variable_name (name) @local.bound))
(foreach_statement (variable_name (name) @local.bound))
(foreach_statement (pair (variable_name (name) @local.bound)))
(foreach_statement (pair (_) (variable_name (name) @local.bound)))
(assignment_expression left: (list_literal (variable_name (name) @local.bound)))
(reference_assignment_expression left: (variable_name (name) @local.bound))
(catch_clause name: (variable_name (name) @local.bound))
(global_declaration (variable_name (name) @local.bound))
; A condition and what it encloses (`if`, `elseif`, `while`), and the else branch as the code that runs when the
; condition does not hold. Core prints them as written around a site; it never evaluates them.
(if_statement body: (_) @condition.body) @condition
(if_statement body: (_) @condition.body alternative: (else_clause body: (_) @condition.else)) @condition
(else_if_clause body: (_) @condition.body) @condition
(while_statement body: (_) @condition.body) @condition
; A value a routine returns (`return $user->admin || isDev($user);`): a condition when its operators give it a shape.
(return_statement (_) @condition.return)
; A write to a property path (`$request->state->user_role = "editor";`), spelt as a dotted name through refine.receiver: core
; matches a use of the same dotted name elsewhere (a template's condition) to it by name, never as certain.
(assignment_expression left: (member_access_expression) @write)
(augmented_assignment_expression left: (member_access_expression) @write)
