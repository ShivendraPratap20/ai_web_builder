<?php

namespace App\Enums;

enum ProjectStatus: string
{
    case FAILED          = 'FAILED';
    case DRAFTED         = 'DRAFTED';
    case EXTRACTING_INFO = 'EXTRACTING INFO';
    case CLARIFYING      = 'CLARIFYING';
    case WAITING         = 'WAITING';
    case GENERATING      = 'GENERATING';
    case SUCCESS         = 'SUCCESS';
    case MERGING_INFO    = 'MERGING';
    case CONFLICTS       = 'CONFLICTS';
}