import {Slot} from '@radix-ui/react-slot';
import {cva,type VariantProps} from 'class-variance-authority';
import type {ButtonHTMLAttributes} from 'react';
const styles=cva('button',{variants:{variant:{primary:'primary',ghost:'ghost',quiet:'quiet',danger:'danger'}},defaultVariants:{variant:'ghost'}});
export function Button({asChild,variant,className,...props}:ButtonHTMLAttributes<HTMLButtonElement>&VariantProps<typeof styles>&{asChild?:boolean}){const Comp=asChild?Slot:'button';return <Comp className={styles({variant,className})} {...props}/>;}
