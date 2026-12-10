import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'group', pure: true,
    standalone: false
})
export class GroupPipe implements PipeTransform {
    public transform(value: Array<any>, by: number): Array<any> {
        if (!by)
            by = 1;

        let groups: Array<any> = [];
        if (!value)
            return groups;


        for (let i = 0; i < value.length; i += by) {
            groups.push(value.slice(i, i + by));
        }
        return groups;
    }
}
