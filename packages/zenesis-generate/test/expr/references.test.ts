import { zs } from "@lib"
import { z } from "zod"
import { A, B, SomeImport, cases, decls, ts } from "./helpers.js"

const { G1, G2 } = decls

cases("ambient types", [
    ts(A, "A"),
    ts(z.promise(A), "Promise<A>"),
    ts(z.record(z.string(), A), "Record<string, A>"),
    ts(z.promise(z.promise(A)), "Promise<Promise<A>>"),
    ts(z.promise(A.or(B)), "Promise<A | B>")
])

cases("zod nodes emitted as built-in generic types", [
    ts(z.date(), "Date"),
    ts(z.promise(A), "Promise<A>"),
    ts(z.map(A, B), "Map<A, B>"),
    ts(z.set(A), "Set<A>"),
    ts(z.record(z.string(), B), "Record<string, B>"),
    ts(z.partialRecord(z.enum(["a", "b"]), B), 'Partial<Record<"a" | "b", B>>'),
    ts(A.readonly(), "Readonly<A>"),
    ts(z.tuple([A, B]).readonly(), "Readonly<[A, B]>"),
    ts(z.array(A).readonly(), "Readonly<A[]>"),
    ts(A.readonly().readonly(), "Readonly<Readonly<A>>")
])

cases("instantiation", [
    ts(G1.make(A), "G1<A>"),
    ts(G2.make(A, B), "G2<A, B>"),
    ts(G1.make(G1.make(A)), "G1<G1<A>>"),
    ts(G2.make(G1.make(A), B), "G2<G1<A>, B>"),
    ts(G1.make(A.or(B)), "G1<A | B>"),
    ts(G1.make(zs.fun().returns(A)), "G1<() => A>"),
    ts(G1.make(z.array(A)), "G1<A[]>"),
    ts(G1.make(zs.keyof(A)), "G1<keyof A>")
])

cases("declaration references", [
    ts(decls.SomeClass, "SomeClass"),
    ts(decls.SomeInterface, "SomeInterface"),
    ts(decls.SomeTypeAlias, "SomeTypeAlias"),
    ts(decls.SomeEnum, "SomeEnum"),
    ts(SomeImport, "SomeImport"),
    ts(decls.SomeGenericClass.make(A), "SomeGenericClass<A>"),
    ts(decls.SomeGenericInterface.make(A), "SomeGenericInterface<A>"),
    ts(decls.SomeGenericTypeAlias.make(A), "SomeGenericTypeAlias<A>")
])
