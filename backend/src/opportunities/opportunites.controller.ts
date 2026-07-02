import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { OpportunitesService } from './opportunites.service';
import { CreateOpportuniteDto } from './dto/create-opportunite.dto';
import { UpdateOpportuniteDto } from './dto/update-opportunite.dto';
import { QueryOpportuniteDto } from './dto/query-opportunite.dto';

@Controller('opportunites')
export class OpportunitesController {
  constructor(private readonly service: OpportunitesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateOpportuniteDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(@Query() query: QueryOpportuniteDto) {
    return this.service.findAll(query);
  }

  // Placé avant ":id" pour éviter tout conflit de route
  @Get('pipeline/recap')
  recapPipeline() {
    return this.service.recapPipeline();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOpportuniteDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }
}
