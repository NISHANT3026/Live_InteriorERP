import { Body, Delete, Get, Param, Post, Put, Query } from "@nestjs/common";
import { CurrentUser } from "./current-user.decorator";
import { ListQuery, ResourceService } from "./resource.service";

export abstract class ResourceController<TCreate = any, TUpdate = Partial<TCreate>> {
  protected abstract readonly model: any;
  protected readonly include?: any;

  constructor(protected readonly resources: ResourceService) {}

  @Get()
  findMany(@CurrentUser() user: any, @Query() query?: ListQuery) {
    return this.resources.findMany(this.model, user.companyId, this.include, query);
  }

  @Get(":id")
  findOne(@CurrentUser() user: any, @Param("id") id: string) {
    return this.resources.findOne(this.model, user.companyId, id, this.include);
  }

  @Post()
  create(@CurrentUser() user: any, @Body() dto: TCreate) {
    return this.resources.create(this.model, user.companyId, dto, this.include);
  }

  @Put(":id")
  update(@CurrentUser() user: any, @Param("id") id: string, @Body() dto: TUpdate) {
    return this.resources.update(this.model, user.companyId, id, dto, this.include);
  }

  @Delete(":id")
  remove(@CurrentUser() user: any, @Param("id") id: string) {
    return this.resources.remove(this.model, user.companyId, id);
  }
}
