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

    class<Members extends ZsMemberShaped>(
        producer: (this: MemberFactory<ZsClass>) => Iterable<Members>
    ) {
        return ZsClass.create(producer, this._owner)
    }

    interface<Members extends ZsMemberShaped>(
        producer: (this: MemberFactory<ZsInterface>) => Iterable<Members>
    ) {
        return ZsInterface.create(producer, this._owner)
    }

    typeAlias<Type extends ZsMonoLike>(
        definition: TypeAliasProducer<Type>
    ) {
        return ZsTypeAlias.create(definition, this._owner)
    }

    const<Type extends ZsMonoLike>(type: Type) {
        return ZsValue.create(type, this._owner).style("const")
    }

    let<Type extends ZsMonoLike>(type: Type) {
        return ZsValue.create(type, this._owner).style("let")
    }

    var<Type extends ZsMonoLike>(type: Type) {
        return ZsValue.create(type, this._owner).style("var")
    }

    function<Type extends ZsMonoLike>(type: Type) {
        return ZsValue.create(type, this._owner).style("function")
    }
}