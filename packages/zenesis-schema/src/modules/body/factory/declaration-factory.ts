import type { $Has_MemberShape } from "../../../core/bases/constraints.js"
import type { $ZsMonoLike } from "../../../core/bases/constraints.js"
import { ZsTypeVar } from "../../../core/generics/type-var.js"
import { MemberFactory } from "../../../declarations/body/member-factory.js"
import { ZsClass } from "../../../declarations/class/class.js"
import { ZsInterface } from "../../../declarations/interface/interface.js"
import { ZsTypeAlias } from "../../../declarations/type-alias/type-alias.js"
import type { TypeAliasProducer } from "../../../declarations/type-alias/builder.js"
import { ZsValue } from "../../../declarations/value/value.js"
import { GenericDeclarationFactory } from "./generic-declaration-factory.js"
import type { ZsOwner } from "../../../core/owners/owner.js"
import type { EnumLike } from "../../../members/shared.js"
import { ZsEnum } from "../../../declarations/enum/enum.js"

export class DeclarationFactory {
    constructor(private _owner: ZsOwner) {}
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

    class<Members extends $Has_MemberShape>(
        producer: (this: MemberFactory<ZsClass>) => Iterable<Members>
    ) {
        return ZsClass.create(producer, this._owner)
    }

    interface<Members extends $Has_MemberShape>(
        producer: (this: MemberFactory<ZsInterface>) => Iterable<Members>
    ) {
        return ZsInterface.create(producer, this._owner)
    }

    typeAlias<Type extends $ZsMonoLike>(definition: TypeAliasProducer<Type>) {
        return ZsTypeAlias.create(definition, this._owner)
    }

    const<Type extends $ZsMonoLike>(type: Type) {
        return ZsValue.create(type, this._owner).style("const")
    }

    let<Type extends $ZsMonoLike>(type: Type) {
        return ZsValue.create(type, this._owner).style("let")
    }

    var<Type extends $ZsMonoLike>(type: Type) {
        return ZsValue.create(type, this._owner).style("var")
    }

    function<Type extends $ZsMonoLike>(type: Type) {
        return ZsValue.create(type, this._owner).style("function")
    }

    enum<Enum extends EnumLike>(definition: Enum) {
        return ZsEnum.create(definition, this._owner)
    }
}
