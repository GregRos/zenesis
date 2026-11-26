# General
1. Prefer  `toMatchObject` instead of individual property checks
# Expressions
Write a test file for each zs type expression. Place next to the source as `src/expressions/<area>/EXPR.test.ts`.

```
if.test.ts
function.test.ts
keyof.test.ts
```
Each expression should be tested in its own file. The file should contain short test cases. It's possible to define the object in module scope and run different test cases on it.

This should test:

1. CASE: Created correctly via `Thing.create` and has the right properties.
2. TYPE CASE: inferred type is as expected
3. CASES: Any transformation method changes the data 
4. TYPE CASES: Transformation methods result in objects with the correct compile type
5. CASES: Parses correctly (1-3 simple cases)

Embed inside vanilla zod expressions:

1. Has right type
2. Parses correctly (1-3 simple cases)

# Members
Place next to the source as `src/members/<member>/MEMBER.test.ts`

```
method.test.ts
property.test.ts
call.test.ts
construct.test.ts
constructor.test.ts
```

Write a test for each zs type member.

1. CASE: Created correctly via `Thing.create`
2. TYPE CASE: inferred shape type is as expected
3. CASE: mutators behave correctly (and mutate)\

Place inside a `ZsInterface` as lone member.

1. CASES: result parses correctly (1-3 cases)
2. TYPE CASE: result has the right inferred type

Note that the following cannot be parsed and should result in an error:

1. Overloaded methods
2. Call signatures
3. Construct signatures
4. Constructors
## Overloaded members
Make sure to run the test with both overloaded members and not where applicable.

# Properties
Schemas with readonly and optional should translate to optional/readonly properties.

# Declarations
Place next to the source as `src/declarations/<declaration>/DECLARATION.test.ts`

Examples:
```
type-alias.test.ts
class.test.ts
interface.test.ts
```

Non-generic

Write a test for each zs module-level declaration.

1. CASE: Created correctly via `Thing.create`
Use a combo of all applicable members:


1. CASES: Parseseveral applicable members:
2. TYPE CASE: Has the right inferred type
3. 


# Generic declarations
This should focus on special cases involving the generics system. There should be tests for specific generic nodes.

## type-vars
1. CASE: created correctly via `.create`
2. CASES: building/transforming works correctly

## type-arg
1. CASE: Created correctly via `.create`
2. TYPE CASES: Type reflects linked type var
3. CASE: parses correctly

## ZsGeneric
Create some type vars to use with it.

1. CASE: created correctly via `.create`
2. CASES: instantiate successfully using `.make`.
    1. CASES: results as `ZsInstantiation`
    2. CASES: results have the right type
3. CASES: fail to instantiate when input types are incompatible


# ZsInstantiation
Build an instantiation of a ZsGeneric.

1. CASE: parses correctly
2. 
