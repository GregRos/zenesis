import type { ZsMonoLike } from "../../../core/mono-type.js"
import { ZsTypeVar } from "../../../generics/type-var.js"
import { MemberFactory } from "../../members/provider/factory.js"
import type { ZsMemberShaped } from "../../members/shared.js"
import { ZsClass } from "../class/class.js"
import { ZsInterface } from "../interface/interface.js"
import { ZsTypeAlias } from "../type-alias/type-alias.js"
import type { TypeAliasProducer } from "../type-alias/shared.js"
import { ZsValue } from "../value/value.js"
import { DeclarationFactoryBase } from "./shared.js"
import { GenericDeclarationFactory } from "./generic-factory.js"

export class DeclarationFactory extends DeclarationFactoryBase {
    forall<Names extends [string, ...string[]]>(
        ...names: Names
    ): GenericDeclarationFactory<{
        [I in keyof Names]: ZsTypeVar<Names[I]>
    }> {
        return new GenericDeclarationFactory(
            this._owner,
            names.map(name => ZsTypeVar.create(name)) as any
        )
    }

    class<Name extends string, Members extends ZsMemberShaped>(
        name: Name,
        producer: (this: MemberFactory<ZsClass>) => Iterable<Members>
    ) {
        return ZsClass.create(producer).Declare(name, this._owner)
    }

    interface<Name extends string, Members extends ZsMemberShaped>(
        name: Name,
        producer: (this: MemberFactory<ZsInterface>) => Iterable<Members>
    ) {
        return ZsInterface.create(producer).Declare(name, this._owner)
    }

    typeAlias<Name extends string, Type extends ZsMonoLike>(
        name: Name,
        definition: TypeAliasProducer<Type>
    ) {
        return ZsTypeAlias.create(definition).Declare(name, this._owner)
    }

    const<Name extends string, Type extends ZsMonoLike>(name: Name, type: Type) {
        return ZsValue.create(type).style("const").Declare(name, this._owner)
    }

    let<Name extends string, Type extends ZsMonoLike>(name: Name, type: Type) {
        return ZsValue.create(type).style("let").Declare(name, this._owner)
    }

    var<Name extends string, Type extends ZsMonoLike>(name: Name, type: Type) {
        return ZsValue.create(type).style("var").Declare(name, this._owner)
    }

    function<Name extends string, Type extends ZsMonoLike>(
        name: Name,
        type: Type
    ) {
        return ZsValue.create(type).style("function").Declare(name, this._owner)
    }
}